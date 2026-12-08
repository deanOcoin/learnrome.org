// the Roman words a reading uses as if known, each with a plain note. the reading marks the first
// time a term appears in an entry and opens its note in place (the same way the small pill under a
// title explains how sure an entry is).
//
// a term is only here if its words mean one thing in this corpus. words with an everyday sense
// too ('province', 'colony', 'forum', 'assembly', 'patron') are left out on purpose: a note under
// the wrong sense is worse than none. where a term has one known false friend, notBefore names the
// words that follow it then ('equestrian statue'); the words may be a phrase ('with consular
// power'), and they go with the term, so nothing in them is marked either. where a whole entry
// means something else by the word (the senate of Carthage, the tribunes at Adrianople, who are
// army officers), notIn names the entry and the term is not marked in it at all. where the note is
// only true from some year on (the Senate of magistrates, not a king's council), from gives the
// year. src/data/glossary.test.ts lists every sentence a term is marked in, so a new term or a new
// entry can be read against it, and fails if a notIn entry no longer uses the term.

export interface Term {
  /** permanent, kebab-case */
  readonly id: string;
  /** the note's heading */
  readonly name: string;
  /** every form the reading may use, lower case, longest first where one contains another */
  readonly words: readonly string[];
  /** one to three plain sentences */
  readonly means: string;
  /** not this term when one of these words (or phrases) comes straight after */
  readonly notBefore?: readonly string[];
  /** ids of the entries that mean something else by the word: never marked there */
  readonly notIn?: readonly string[];
  /** the first year the note is true of (negative is BCE): not marked in an entry dated before it */
  readonly from?: number;
}

export const GLOSSARY: readonly Term[] = [
  // ---- offices
  {
    id: 'consul',
    name: 'Consul',
    words: ['consulships', 'consulship', 'consular', 'consuls', 'consul'],
    means: 'One of Rome’s two chief magistrates, elected together for a single year. Consuls led the armies, and Romans named each year after its pair. Under the emperors the office went on as an honor.',
    // Postumus's own consuls at Trier
    notIn: ['gallic-empire-260ce'],
  },
  {
    id: 'senate',
    name: 'The Senate',
    words: ['senators', 'senator', 'senate'],
    means: 'Rome’s council of serving and former magistrates, who sat for life: about 300 men, and 600 from Sulla’s time. In the Republic it passed no laws of its own, but it directed money, foreign policy and who commanded where. Under the emperors it kept its rank and lost most of its power.',
    // the Republic's Senate: a king's council was not one of magistrates
    from: -509,
    // Tarquin's council; the senates of Carthage, Capua, the Italian rebels, Sertorius, Postumus and
    // Constantinople; the eastern empire's
    notIn: ['expulsion-509bce', 'barcid-spain-237bce', 'capua-syracuse-215bce', 'social-war-91bce', 'sertorius-80bce', 'gallic-empire-260ce', 'constantinople-330ce', 'foederati-382ce', 'east-continues-1453'],
  },
  {
    id: 'military-tribune',
    name: 'Military tribune',
    words: ['military tribunes', 'military tribune'],
    means: 'A senior officer of a legion, six to each. In the Republic he was usually a young man of rank at the start of a public career.',
    // the 'military tribunes with consular power' of the early Republic were chief magistrates
    notBefore: ['with consular power'],
  },
  {
    id: 'tribune',
    name: 'Tribune of the plebs',
    words: ['tribunes of the plebs', 'tribune of the plebs', 'tribunate', 'tribunes', 'tribune'],
    means: 'An officer elected each year by the plebeians to defend them, ten in number from the fifth century BCE. A tribune could veto the acts of magistrates and of the Senate and put laws to the plebeians’ assembly, and to harm him was sacrilege.',
    // army officers at Cynoscephalae and Adrianople, and the guard's officer who killed Caligula
    notIn: ['cynoscephalae-197bce', 'caligula-37ce', 'adrianople-378ce'],
  },
  {
    id: 'tribunician-power',
    name: 'Tribunician power',
    words: ['tribunician powers', 'tribunician power'],
    means: 'The powers of a tribune of the plebs without the office itself. The emperors held them for life and counted the years of their reigns by them.',
  },
  {
    id: 'praetor',
    name: 'Praetor',
    words: ['praetorship', 'praetors', 'praetor'],
    means: 'A magistrate ranking just below the consuls. Praetors ran the law courts in Rome, and governed provinces or led armies abroad.',
  },
  {
    id: 'quaestor',
    name: 'Quaestor',
    words: ['quaestorship', 'quaestors', 'quaestor'],
    means: 'The most junior of the regular magistrates, in charge of public money: the treasury in Rome, or the accounts of a governor or a general abroad.',
  },
  {
    id: 'aedile',
    name: 'Aedile',
    words: ['aediles', 'aedile'],
    means: 'A magistrate who looked after the city of Rome itself: its streets, markets, water, grain and public games.',
  },
  {
    id: 'censor',
    name: 'Censor',
    words: ['censorship', 'censors', 'censor'],
    means: 'One of two senior magistrates elected about every five years to count the citizens, rank them by wealth, let the public contracts and revise the roll of the Senate.',
  },
  {
    id: 'dictator',
    name: 'Dictator',
    words: ['dictatorship', 'dictators', 'dictator'],
    means: 'In the Republic, one man named in an emergency with authority over every other magistrate, for six months at most. Sulla and Caesar made the office into something else.',
  },
  {
    id: 'proconsul',
    name: 'Proconsul',
    words: ['proconsuls', 'proconsular', 'proconsul'],
    means: 'A man who governed a province or commanded an army with a consul’s authority, usually after his own year as consul or praetor.',
  },
  {
    id: 'legate',
    name: 'Legate',
    words: ['legates', 'legate'],
    means: 'A senior officer acting on another man’s authority. Under the emperors a legate commanded a legion or governed one of the emperor’s own provinces.',
  },
  {
    id: 'lictor',
    name: 'Lictor',
    words: ['lictors', 'lictor'],
    means: 'An attendant who walked ahead of a magistrate carrying the fasces. A consul had twelve.',
  },
  {
    id: 'fasces',
    name: 'Fasces',
    words: ['fasces'],
    means: 'A bundle of rods bound round an axe, carried before a magistrate by his lictors as the sign of his power to punish.',
  },
  {
    id: 'cursus-honorum',
    name: 'Cursus honorum',
    words: ['cursus honorum'],
    means: 'The “course of offices”: the fixed ladder a Roman politician climbed, from quaestor to praetor to consul, each with its minimum age.',
  },
  {
    id: 'imperium',
    name: 'Imperium',
    words: ['imperium'],
    means: 'The right to command: the legal power of a magistrate or governor to give orders, lead an army and punish.',
  },
  {
    id: 'triumvirate',
    name: 'Triumvirate',
    words: ['triumvirates', 'triumvirate', 'triumvirs', 'triumvir'],
    means: 'A board of three men. The “First Triumvirate” of Pompey, Crassus and Caesar was a private pact. The second, of Antony, Lepidus and Octavian in 43 BCE, was a legal office with unlimited power.',
  },
  {
    id: 'proscription',
    name: 'Proscription',
    words: ['proscriptions', 'proscription', 'proscribed'],
    means: 'A published list of citizens declared outlaws. Anyone could kill them for a reward, and their property went to the state.',
  },

  // ---- people and ranks
  {
    id: 'patrician',
    name: 'Patrician',
    words: ['patricians', 'patrician'],
    means: 'A member of the small group of old families that held Rome’s offices and priesthoods when the Republic began. A Roman was normally born one. The kings, and much later Caesar and the emperors, added a few families.',
    // the late title Odoacer was given, not a family
    notIn: ['odoacer-476ce'],
  },
  {
    id: 'plebeian',
    name: 'Plebeian',
    words: ['plebeians', 'plebeian', 'plebs'],
    means: 'Any Roman citizen who was not a patrician, which was nearly everyone, rich or poor. Later “the plebs” also meant the ordinary people of the city.',
  },
  {
    id: 'equestrian',
    name: 'Equestrian',
    words: ['equestrian order', 'equestrians', 'equestrian', 'equites'],
    means: 'A member of the wealthy class ranked just below the senators, named for the cavalry it once supplied. Equestrians ran business and the tax contracts and, under the emperors, much of the government.',
    notBefore: ['statue', 'statues', 'monument', 'monuments', 'portrait', 'portraits'],
  },
  {
    id: 'new-man',
    name: 'New man',
    words: ['novus homo', 'new men', 'new man'],
    means: 'The first man of his family to reach the Senate or, more narrowly, the consulship. Marius and Cicero were both new men.',
    // 'the new man murdered by the next one': a new emperor, in the plain sense
    notBefore: ['murdered'],
  },
  {
    id: 'optimates',
    name: 'Optimates',
    words: ['optimates'],
    means: 'Not a party but a label: the politicians who worked through the Senate and defended its authority.',
  },
  {
    id: 'populares',
    name: 'Populares',
    words: ['populares'],
    means: 'Not a party but a label: the politicians who worked through the people’s assemblies and the tribunes, often against the Senate’s wishes.',
  },
  {
    id: 'freedman',
    name: 'Freedman',
    words: ['freedwomen', 'freedwoman', 'freedmen', 'freedman'],
    means: 'A former slave. A Roman citizen’s freed slave became a citizen too, though still bound to the old master as patron.',
  },
  {
    id: 'client-king',
    name: 'Client king',
    words: ['client kingdoms', 'client kingdom', 'client kings', 'client king', 'client states', 'client state'],
    means: 'A ruler who kept his throne as Rome’s dependent ally: he governed at home and followed Rome in war and foreign policy. Many such kingdoms were made provinces when their kings died.',
  },
  {
    id: 'federates',
    name: 'Federates',
    words: ['foederati', 'federates', 'federate'],
    means: 'Peoples settled inside the empire, or beside it, under a treaty. They kept their own leaders and fought for Rome in return for land or pay.',
  },

  // ---- the army
  {
    id: 'legion',
    name: 'Legion',
    words: ['legionaries', 'legionary', 'legions', 'legion'],
    means: 'The main unit of the Roman army, made up of citizens: about 4,200 foot soldiers in the middle Republic and about 5,000 under the early emperors. Late Roman legions were far smaller.',
  },
  {
    id: 'maniple',
    name: 'Maniple',
    words: ['maniples', 'maniple'],
    means: 'A unit of about 120 men, the building block of the legion in the middle Republic, which drew its maniples up in three lines like a checkerboard.',
  },
  {
    id: 'cohort',
    name: 'Cohort',
    words: ['cohorts', 'cohort'],
    means: 'A tenth of a legion, about 480 men, from the late Republic on. Auxiliaries and the guard in Rome were organized in cohorts too.',
  },
  {
    id: 'centurion',
    name: 'Centurion',
    words: ['centurions', 'centurion'],
    means: 'A career officer in command of a century, some sixty to eighty men. The centurions held a legion together.',
  },
  {
    id: 'auxiliaries',
    name: 'Auxiliaries',
    words: ['auxiliaries', 'auxiliary'],
    means: 'Soldiers raised from Rome’s subjects and allies who were not citizens, serving beside the legions as cavalry, archers and light infantry. From Claudius on they earned citizenship after twenty-five years.',
  },
  {
    id: 'praetorian-prefect',
    name: 'Praetorian prefect',
    words: ['praetorian prefects', 'praetorian prefect'],
    means: 'The commander of the Praetorian Guard and, in time, the emperor’s chief minister.',
  },
  {
    id: 'praetorian',
    name: 'Praetorian Guard',
    words: ['praetorian guard', 'praetorians', 'praetorian'],
    means: 'The emperor’s own guard, for two centuries the only large body of troops kept in Rome and Italy. It protected emperors and, more than once, killed one and chose the next. Constantine disbanded it in 312.',
    // Postumus's own guard at Trier
    notIn: ['gallic-empire-260ce'],
  },
  {
    id: 'phalanx',
    name: 'Phalanx',
    words: ['phalanxes', 'phalanx'],
    means: 'A deep block of spearmen fighting shoulder to shoulder. The Macedonian kind carried pikes up to six meters long.',
  },
  {
    id: 'hoplite',
    name: 'Hoplite',
    words: ['hoplites', 'hoplite'],
    means: 'A heavily armed foot soldier with a large round shield and a thrusting spear, who fought shoulder to shoulder in a phalanx. The word is Greek, but Etruscans and early Romans fought the same way.',
  },

  // ---- the emperors' world
  {
    id: 'princeps',
    name: 'Princeps',
    words: ['princeps'],
    means: '“First citizen”: the title Augustus chose in place of king or dictator. The Principate is named for it.',
  },
  {
    id: 'tetrarchy',
    name: 'Tetrarchy',
    words: ['tetrarchy', 'tetrarchs', 'tetrarch'],
    means: '“Rule of four”: Diocletian’s arrangement, from 293, of two senior emperors and two junior ones, each with a part of the empire to defend.',
  },
  {
    id: 'annona',
    name: 'Annona',
    words: ['annona'],
    means: 'The grain supply of the city of Rome, organized by the state. Under the emperors the word also covered the army’s supplies.',
  },

  // ---- religion
  {
    id: 'pontifex-maximus',
    name: 'Pontifex maximus',
    words: ['pontifex maximus'],
    means: 'Rome’s chief priest, the head of the college of pontiffs. From Augustus on the emperor held the office.',
  },
  {
    id: 'vestal',
    name: 'Vestal',
    words: ['vestal virgins', 'vestal virgin', 'vestals', 'vestal'],
    means: 'One of six priestesses who kept the fire of the goddess Vesta burning in the Forum. They served for thirty years, sworn to chastity.',
  },
  {
    id: 'augur',
    name: 'Augur',
    words: ['augurs', 'augury', 'augur'],
    means: 'A priest expert in the signs, above all the flight of birds, by which Romans asked whether the gods approved of public business before it began. A magistrate watched for the signs, and the augurs ruled on what they meant.',
  },
  {
    id: 'arian',
    name: 'Arian',
    words: ['arianism', 'arians', 'arian'],
    means: 'A Christian who held, with the priest Arius, that the Son was made by the Father and was not his equal. Most Goths and Vandals were Arians. The council of Nicaea condemned the teaching in 325, some emperors backed it after that, and from 381 the empire’s church counted it a heresy.',
  },
  {
    id: 'nicene',
    name: 'Nicene',
    words: ['nicene'],
    means: 'Following the creed agreed at Nicaea in 325, which holds the Son to be of one substance with the Father. It became the faith of the empire’s church.',
  },

  // ---- money and land
  {
    id: 'denarius',
    name: 'Denarius',
    words: ['denarii', 'denarius'],
    means: 'Rome’s standard silver coin from about 211 BCE. A legionary under Augustus was paid 225 of them a year.',
  },
  {
    id: 'sesterce',
    name: 'Sesterce',
    words: ['sestertii', 'sestertius', 'sesterces', 'sesterce'],
    means: 'A coin worth a quarter of a denarius, and the unit in which Romans reckoned prices and fortunes.',
  },
  {
    id: 'solidus',
    name: 'Solidus',
    words: ['solidi', 'solidus'],
    means: 'The gold coin Constantine introduced, struck at seventy-two to the Roman pound. It kept its weight for some seven hundred years.',
  },
  {
    id: 'ager-publicus',
    name: 'Public land',
    words: ['ager publicus', 'public land'],
    means: 'Land Rome took in conquest and kept as the state’s own. Who should farm it was the great quarrel of the late Republic.',
  },
];
