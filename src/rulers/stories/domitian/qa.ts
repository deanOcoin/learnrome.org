import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was Domitian really as bad as the sources say?',
    a: "The terror was real, but it fell on one class, and that class wrote the history. Senators were tried for treason and put to death, some of them his own relatives, and philosophers were sent out of Italy. Outside the senate the reign looks well run. He restored the silver coinage, raised the army's pay for the first time since Augustus, and watched his governors so closely that even Suetonius admits they were never more honest. Tacitus and Pliny, who painted him as a monster, both rose steadily in their careers under him, and wrote only after the senate had condemned his memory.",
    events: ['domitian-81ce'],
  },
  {
    q: "Did he really make people call him 'master and god'?",
    a: "Suetonius says he dictated a letter for his agents to send out, beginning 'Our master and god orders this done', and that from then on people spoke and wrote to him that way. The poet Martial uses them in his epigrams. But no surviving coin, inscription or document of Domitian's own office calls him a god. Some historians think he allowed the flattery rather than demanded it, and that his enemies turned it into a rule. After he died, Martial wrote that flattery would not get the words out of him again. Two centuries later Diocletian made 'our lord' the emperor's everyday title, and visitors knelt to kiss his robe.",
    events: ['domitian-81ce', 'dominus-court-290ce'],
  },
  {
    q: 'What happened after he was killed?',
    a: "The senate named one of its own emperor the same day: Marcus Cocceius Nerva, an elderly former consul. The people took the news calmly, Suetonius says, but the soldiers grieved and wanted Domitian made a god. In 97 the Praetorian Guard besieged Nerva in the palace and made him hand over the killers, his chamberlain Parthenius among them, and then thank the men who executed them. Nerva, childless and with no army of his own, adopted Trajan, the commander on the upper Rhine. He died in January 98, and Trajan became emperor.",
    events: ['nerva-trajan-96ce', 'domitian-81ce'],
  },
  {
    q: 'What became of Decebalus?',
    a: "Domitian's peace of 89 left him on his throne as a friend of Rome, with Roman engineers and a yearly payment that many Romans called tribute. Trajan ended it. In two wars, from 101 to 102 and from 105 to 106, he crossed the Danube, bridged it on stone piers at Drobeta and took the Dacian capital, Sarmizegetusa. Decebalus fled, and as Roman cavalry closed in he cut his own throat. Dacia became a province, and its gold paid for Trajan's Forum and for the Column that tells the story of the war.",
    events: ['dacian-wars-101ce'],
  },
  {
    q: 'Did the black dinner really happen?',
    a: "We have it only from Cassius Dio, who wrote more than a century later, and for these years his history survives only in a Byzantine summary. He tells it as a cruel joke on the guests, and says people called the celebrations after the Dacian war a funeral feast for the dead. Roman diners did enjoy a reminder of death at table: in Petronius's novel the rich freedman Trimalchio has a silver skeleton brought in, and acts out his own funeral. Some historians think a macabre party grew into a threat in the retelling. Others take Dio at his word.",
    events: ['domitian-81ce'],
  },
  {
    q: 'Did Domitian persecute the Christians?',
    a: "Later Christian writers said he did. From the late second century they counted him the second persecutor after Nero, and an old tradition dates the Book of Revelation to his reign. Evidence for a persecution across the empire is thin. Dio says that in 95 Domitian's cousin Flavius Clemens was executed, and his wife Domitilla exiled, for 'atheism' and drifting into Jewish ways, which might mean Judaism, Christianity or neither. Christians later claimed Domitilla as one of their own, and a catacomb in Rome bears her name. Her steward, Suetonius says, was Stephanus. Before 250, action against Christians stayed local.",
    events: ['christian-growth-170ce', 'great-persecution-303ce'],
  },
  {
    q: 'What is left of Domitian in Rome?',
    a: "More than the senate wanted. Most of the ruins on the Palatine, the hill that gave us the word palace, are his palace, and the long oval of Piazza Navona keeps the shape of the stadium he built for Greek-style games. He finished the Colosseum and set up the Arch of Titus for his brother. His portraits fared worse. Many were recut into other emperors, and on one of the marble reliefs found under the Palazzo della Cancelleria, his face was carved again into Nerva's.",
    events: ['domitian-81ce', 'jerusalem-70ce'],
  },
];
