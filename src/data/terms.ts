// where the story itself explains a word. pointers, not definitions: each names the entry and a
// phrase that occurs once in its prose, and search shows the sentence that holds it ("what is a
// tribune"). nothing here is written for the reader; the words are the corpus's own. kept out of
// src/data/events/, which rides in the first-paint chunk

/** where the story itself explains a word: the entry, and a phrase that occurs exactly once in its prose */
export interface Term {
  term: string;
  also?: string[];
  event: string;
  phrase: string;
}

export const TERMS: Term[] = [
  { term: 'plebeian', also: ['plebeians', 'plebs'], event: 'plebs-secession-494bce', phrase: 'the mass of citizens outside the closed circle of patrician aristocrats' },
  { term: 'province', also: ['provincia', 'provinces'], event: 'sicilia-province-241bce', phrase: 'a word that first meant a task given to a magistrate' },
  { term: 'equestrian', also: ['equestrians', 'equites'], event: 'second-triumvirate-43bce', phrase: 'the wealthy class just below the senators' },
  { term: 'fasces', event: 'tarquinius-priscus-616bce', phrase: 'an axe bound into a bundle of rods' },
  { term: 'auxiliary', also: ['auxiliaries'], event: 'army-life-120ce', phrase: 'a non-citizen in one of the supporting regiments' },
  { term: 'princeps', event: 'first-settlement-27bce', phrase: 'He would call himself princeps, the first citizen' },
  { term: 'dictator', event: 'consuls-509bce', phrase: 'one man with full power, no colleague and no appeal' },
  { term: 'imperium', event: 'consuls-509bce', phrase: 'command in war, jurisdiction, the power of life and death' },
  { term: 'federates', also: ['federate'], event: 'visigoth-settlement-418ce', phrase: 'held as federates, which meant they were pledged to fight for the empire' },
  { term: 'consul', also: ['consuls'], event: 'consuls-509bce', phrase: 'The top office passed to a pair of consuls, elected for a single year' },
  // the words the corpus glosses where they stand
  { term: 'insula', also: ['insulae'], event: 'insulae-urban-100bce', phrase: 'a timber-and-rubble apartment block' },
  { term: 'novus homo', also: ['new man'], event: 'jugurthine-112bce', phrase: 'the first of his family to reach the Senate' },
  { term: 'annona', event: 'grain-dole-58bce', phrase: 'the whole system of supply that later stretched as far as Egypt' },
  { term: 'coloni', also: ['colonus'], event: 'bureaucracy-tax-300ce', phrase: 'tied tenant farmers, the coloni' },
  { term: 'denarius', also: ['denarii'], event: 'denarius-211bce', phrase: 'a new silver coin, the denarius' },
  { term: 'solidus', also: ['solidi'], event: 'solidus-312ce', phrase: 'a new gold coin, the solidus' },
  { term: 'nexum', event: 'plebs-secession-494bce', phrase: 'an archaic arrangement called nexum' },
  { term: 'tribune', also: ['tribunes'], event: 'plebs-secession-494bce', phrase: 'sat inside the Roman state as a licensed opposition' },
  { term: 'clientela', also: ['client', 'clients', 'patron', 'patrons'], event: 'client-patron-460bce', phrase: 'the hereditary bond between a patron and his clients' },
  { term: 'patria potestas', event: 'patria-potestas-440bce', phrase: 'the power of the father' },
  { term: 'limes', event: 'agri-decumates-85ce', phrase: 'a continuous line of palisade, towers and garrisons' },
  { term: 'decurion', also: ['decurions'], event: 'provincial-elite-140ce', phrase: 'a decurion, a town councilor' },
  { term: 'cursus honorum', event: 'sertorius-80bce', phrase: 'the regular ladder of offices' },
  { term: 'optimates', also: ['optimate'], event: 'pompey-disbands-62bce', phrase: "the Senate's conservative core" },
  { term: 'populares', also: ['popularis'], event: 'gracchus-gaius-123bce', phrase: "the politicians who worked through the people's assemblies" },
  { term: 'latifundia', also: ['latifundium'], event: 'latifundia-crisis-180bce', phrase: 'ranches and plantation estates worked by slave gangs' },
  { term: 'publicani', also: ['publican', 'publicans'], event: 'pergamon-133bce', phrase: 'private tax contractors drawn from the equestrian order' },
  { term: 'Praetorians', also: ['Praetorian', 'Praetorian Guard'], event: 'standing-army-25bce', phrase: 'the only substantial armed force in Italy' },
  // not in the planning list, found while checking the words left out: the praetor's own entry glosses him
  { term: 'praetor', also: ['praetors'], event: 'praetor-edict-130ce', phrase: 'the magistrate who ran the civil courts in Rome' },
  // Caesar as a rank: the junior emperor's title from Diocletian on. only the forms that name the
  // rank: a bare "caesar" means the man for most readers, and the reading's own matches answer it
  { term: 'Caesar as a rank', also: ['Caesar rank', 'junior emperor'], event: 'julian-361ce', phrase: 'made him Caesar (junior emperor)' },
];
