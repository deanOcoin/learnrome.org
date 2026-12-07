import type { QA } from '../../types';

/** what a reader asks once the Column has been climbed: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'What happened to Dacia after Trajan?',
    a: "It stayed a Roman province for about 165 years. Trajan filled it with settlers from all over the empire, and its gold mines were worked for generations. In the 270s, with the empire fighting on every frontier at once, Aurelian pulled the army and the government back south of the Danube, the first time Rome gave up a major province on purpose. He kept the name for a new Dacia made out of Moesia, on the river's southern bank. Romanian, the language spoken there today, comes down from the Latin those settlers brought.",
    events: ['dacian-wars-101ce', 'aurelian-270ce'],
  },
  {
    q: 'What is left of the Column today?',
    a: "Nearly all of it. It still stands in Rome, with some 2,600 figures winding up the shaft, and a spiral stair inside still climbs to the top, lit by narrow slits cut through the band. What's gone is what stood at either end. Trajan's statue was lost in the Middle Ages, and since 1587 Saint Peter has stood there instead, put up by Pope Sixtus V. The golden urn has vanished too. Plaster casts in London's Victoria and Albert Museum let you look at the upper windings at eye level.",
    events: ['dacian-wars-101ce'],
  },
  {
    q: "Is Trajan's bridge over the Danube still there?",
    a: "Only its feet. Dio says Hadrian took down the timber road that ran across it, afraid that raiders would use it to cross into the empire. The stone piers stood in the river for centuries after, and the stumps of the end piers still stand on both banks, at Drobeta-Turnu Severin in Romania and at Kladovo in Serbia. Upstream in the Iron Gates gorge, a plaque Trajan's men cut in the cliff for their new road survives as well, lifted higher up the rock when a dam flooded the gorge.",
    events: ['dacian-wars-101ce', 'hadrian-117ce'],
  },
  {
    q: 'Why did Hadrian give the east back?',
    a: "Because Rome couldn't hold it. Mesopotamia rose within months of being made a province, the Jewish revolt had wrecked the rear, and every garrison on the Tigris was a garrison taken from the Rhine or the Danube. Hadrian's biographer has him quoting old Cato, that a people who can't be held should be let go. He was also new to the throne and unsure of it, in no position to fight a long war. The frontier he settled on held, give or take, for centuries, and the land he gave back stayed a battlefield between Rome and Persia.",
    events: ['hadrian-117ce', 'trajan-parthia-114ce'],
  },
  {
    q: 'Was Trajan really the best of the emperors?',
    a: "The Senate thought so. In 114 it gave him the title *Optimus*, the best, and two and a half centuries later it was still wishing each new emperor would be better than Trajan. Some of that he earned. He was courteous to senators, built roads, harbours and a forum, and paid for food for poor children in the towns of Italy. Some of it is the sources. Pliny's speech of praise was given to his face, and Dio's account of these years survives only in a later summary. And the adoption that made him emperor was forced on Nerva by the guard.",
    events: ['nerva-trajan-96ce', 'dacian-wars-101ce'],
  },
  {
    q: 'How much gold did Dacia really yield?',
    a: "Nobody knows. A writer of the sixth century, John Lydus, quotes Trajan's doctor Crito for millions of pounds of gold, twice as much silver and half a million captives. Those figures are far too high, and modern historians cut them hard, some by a factor of ten. What is certain is the effect. Part of the royal treasure was dug up from under a river Decebalus had turned aside to hide it, and the spoil paid for the games, the forum and the Column. It was the last time a Roman conquest clearly paid for itself.",
    events: ['dacian-wars-101ce'],
  },
  {
    q: 'Who was Tiberius Claudius Maximus?',
    a: "A soldier who rose from the ranks, and the one man we can name in the hunt for Decebalus. His tombstone, which he set up while he was still alive, was found near Philippi in northern Greece in 1965. It lists his career: a legionary, then a cavalryman, decorated in the Dacian wars, made a scout, and the man who captured Decebalus and brought his head to Trajan. Its carving shows him riding at the king, who has fallen by a tree, much as the Column shows it. It is our only account of the moment from someone who was there.",
    events: ['dacian-wars-101ce'],
  },
];
