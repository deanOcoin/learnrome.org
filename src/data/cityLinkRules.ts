// the authored side of the cities in the text (src/lib/cityLinks.ts): where the rules are too
// narrow or too wide for one entry. a wrong match is a wrong fact shown as a link, so every line
// here says why, and every link they make is written out in
// src/data/events/generated/city-links.review.md for a person to read. never imported by the app

/** a name the rules would leave alone that does mean a place here: entry id -> name -> place id */
export const MEANT: Record<string, Record<string, string>> = {
  // Herod's harbour city on the coast of Judaea, not Iol Caesarea in Mauretania, the only place
  // the rules knew by that name in 20 BCE (the line was NOT_MEANT until this table could say which)
  'concrete-engineering-20bce': { Caesarea: 'caesarea-maritima' }, // "At Caesarea, Herod's engineers were sinking wooden forms into the open sea"
  'judaea-province-6ce': { Caesarea: 'caesarea-maritima' }, // "based at Caesarea on the coast rather than at Jerusalem"
  // Basil's Caesarea, in Cappadocia
  'bishops-elite-350ce': {
    Caesarea: 'caesarea-mazaca', // "Basil built a whole charitable complex outside Caesarea"
    Carthage: 'carthage', // "In a great see such as Carthage, Antioch or Alexandria": the city whose bishop it was
  },
  // the Latin name of Massalia, said once
  'narbonensis-121bce': { Massilia: 'massalia' }, // "Rome's old ally Massilia (Marseille) asked for help"
  'clodius-52bce': { Massilia: 'massalia' }, // "Milo went into exile at Massilia"
  'ilerda-49bce': { Massilia: 'massalia' }, // "his officers took Massilia by siege"
  // the Seleucid king outside the city, on the day of Eleusis
  'eleusis-168bce': { Alexandria: 'alexandria' }, // "stood outside Alexandria with a victorious army"
  // the treaty was sworn at Apamea in Phrygia, not at the Syrian Apamea
  'magnesia-190bce': { Apamea: 'apamea-phrygia' }, // "The Treaty of Apamea in 188"
  'pergamon-133bce': { Apamea: 'apamea-phrygia' }, // "since the Treaty of Apamea in 188"
  // Octavius was with the army at Apollonia in Illyria, not the Apollonia on the Black Sea
  'caesars-will-44bce': { Apollonia: 'apollonia-illyria' }, // "away across the Adriatic at Apollonia with the army"
  // Pergamon is a power's name; here it is the city asking for a temple
  'imperial-cult-12bce': { Pergamon: 'pergamon' }, // "the cities of Pergamon and Nicomedia asked permission"
  // Hatra is a power's name; in these three it is the fortress under siege
  'trajan-parthia-114ce': { Hatra: 'hatra' }, // "the desert fortress of Hatra held out against a siege"
  'severus-193ce': { Hatra: 'hatra' }, // "Twice Severus failed to take the desert fortress of Hatra"
  'sassanids-224ce': { Hatra: 'hatra' }, // "the desert fortress of Hatra ... fell to him around 240"
  // Palmyra is a power's name; here it is the city Aurelian took twice
  'aurelian-270ce': { Palmyra: 'palmyra' }, // "Palmyra surrendered and was spared, then revolted in 273, and this time it was stormed"
  // Carthage is the power's name in 21 entries; in these it is the city
  'cyprian-plague-249ce': { Carthage: 'carthage' }, // "Cyprian, bishop of Carthage"
  'persecution-decius-250ce': { Carthage: 'carthage' }, // "Cyprian of Carthage, who had gone into hiding"
  'vandal-sack-455ce': { Carthage: 'carthage' }, // "her two daughters sailed to Carthage with the cargo"
  'expedition-468ce': { Carthage: 'carthage' }, // "three forces to converge on Carthage"
  'justinian-527ce': { Carthage: 'carthage' }, // "two battles, Carthage retaken"
};

/** a name the rules would link that means something else here: entry id -> names. say why beside each */
export const NOT_MEANT: Record<string, string[]> = {
  'social-war-91bce': ['Italica'], // the rebels' new name for Corfinium, not the town near Seville
  'eleusis-168bce': ['Eleusis'], // the suburb of Alexandria, not the sanctuary in Attica
  'milvian-312ce': ['Susa'], // Segusio in the Alps, not Susa in Elam
  'sassanids-224ce': ['Antioch'], // part of the name Better-than-Antioch-of-Shapur
  // Constantine's half-sister, not Salamis on Cyprus. only the place's later name (from 350) keeps
  // her a word now, and a change of that year would make a woman a link without this line
  'milan-313ce': ['Constantia'], // "marrying his half-sister Constantia to Licinius"
  'constantine-sole-324ce': ['Constantia'], // "Constantia negotiated her husband's surrender"
};

/** a name the prose uses that the place does not bear in that year: an earlier or later name, or today's.
 * each was read in every body sentence it would link, and means the place in all of them. left
 * out on purpose: Naples ("the Bay of Naples"), Messina ("the strait of Messina"), Caesarea
 * (three different cities; MEANT says which), London (the one body that says it also says
 * Londinium), Marseille (said only beside Massilia), and Constantine, which is the emperor */
export const CONVENTIONAL: { name: string; place: string; why: string }[] = [
  { name: 'Beneventum', place: 'beneventum', why: 'the battle of 275 BCE is known by the name the town took in 268' },
  { name: 'Milan', place: 'mediolanum', why: 'the prose calls the late imperial capital Milan throughout' },
  { name: 'Trier', place: 'augusta-treverorum', why: 'the capital of the Gallic empire and the tetrarchs, by its modern name' },
  { name: 'York', place: 'eboracum', why: 'where Constantius died in 306' },
  { name: 'Toulouse', place: 'tolosa', why: 'the Visigoths’ seat in Aquitaine' },
  { name: 'Cologne', place: 'colonia-agrippina', why: 'the Ubian settlement and the court of 260, by its modern name' },
  { name: 'Mainz', place: 'mogontiacum', why: 'the Rhine fortress Postumus would not let his troops sack' },
  { name: 'Lyon', place: 'lugdunum', why: 'where Claudius’s speech survives on bronze' },
  { name: 'Paris', place: 'lutetia', why: 'where Julian’s troops proclaimed him in 360' },
  { name: 'Strasbourg', place: 'argentorate', why: 'Julian’s battle of 357' },
  { name: 'Reims', place: 'durocortorum', why: 'sacked after the Rhine crossing of 406' },
  { name: 'Worms', place: 'borbetomagus', why: 'sacked after the Rhine crossing of 406' },
  { name: 'Bordeaux', place: 'burdigala', why: 'one end of the Garonne valley the Visigoths were given' },
  { name: 'Orléans', place: 'cenabum', why: 'nearly taken by Attila in 451' },
  { name: 'Metz', place: 'divodurum', why: 'burned by Attila in 451' },
  { name: 'Cartagena', place: 'carthago-nova', why: 'where Majorian’s fleet was burned in 460' },
  { name: 'Ankara', place: 'ancyra', why: 'how far Zenobia’s armies reached' },
];

/** place names that are also ordinary English words: never linked */
export const COMMON: string[] = [];
