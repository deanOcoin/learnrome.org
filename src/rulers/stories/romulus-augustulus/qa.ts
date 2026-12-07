import type { QA } from '../../types';

/** what a listener asks once the lamp goes down: the famous date checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did the Roman Empire fall in 476?',
    a: 'Not as anyone alive at the time saw it. In 476 a teenage usurper lost a throne whose powers had already passed to generals and kings. In Italy the senate still met, consuls were still named, Roman law still ran, and the same officials collected the taxes, now for Odoacer, who governed in the eastern emperor’s name. The eastern half of the empire, ruled from Constantinople, carried on for another 977 years, until 1453, and its people called themselves Romans to the end. The date’s fame came later. A chronicler in Constantinople first marked 476 as the end of the western empire around 518, and later historians made it the fall.',
    events: ['odoacer-476ce', 'east-continues-1453', 'why-west-fell-565ce'],
  },
  {
    q: 'Was he really the last emperor in the west?',
    a: 'In law, no. Constantinople never recognised him. To the eastern court the western emperor was still Julius Nepos, whom Orestes had driven out in 475, and who went on ruling Dalmatia from Salona. The emperor Zeno told the senate’s envoys to take Nepos back, and Odoacer even struck coins in his name, while making sure he never crossed the Adriatic. Nepos was murdered by his own men near Salona in 480, and some historians date the end of the western line from then. Tradition has kept the better story, the boy with the names of Rome’s founder and its first emperor.',
    events: ['nepos-480ce', 'odoacer-476ce'],
  },
  {
    q: 'What became of Romulus Augustulus?',
    a: 'Nobody knows for certain. Odoacer sent him to live in Campania with his family on an income of six thousand gold solidi a year, and Jordanes and Marcellinus name the place, the Castellum Lucullanum, a fortified villa on the bay of Naples. A letter of King Theoderic, written between 507 and 511 and kept in Cassiodorus’s collection, confirms what had been given to a Romulus and his mother, and it may be him. Some historians think his mother was the noble lady Barbaria, who in the 490s gave the body of Saint Severinus a resting place in the castle, where his monks then lived.',
    events: ['odoacer-476ce'],
  },
  {
    q: 'Who was Odoacer, and what happened to him?',
    a: 'A soldier from the world of the Huns, like Orestes. His father was an Edeco, most likely the man who went to Constantinople with Orestes in 449, and Odoacer came to Italy young and rose in the army there. After 476 he ruled Italy for seventeen years, as king to his soldiers and, to Romans, as the emperor’s officer. He kept the senate and Roman administration working, gave his men their land, got Sicily back from the Vandals by treaty and took Dalmatia after Nepos died. In 488 Zeno sent the Ostrogoth Theoderic against him. After a long siege of Ravenna the two agreed to share Italy, and in 493 Theoderic killed him with his own hand at a banquet.',
    events: ['odoacer-476ce', 'nepos-480ce'],
  },
  {
    q: 'What happened to the regalia?',
    a: 'They stayed in Constantinople for twenty years. The senate’s envoys came in the boy’s own name, Malchus says, and Zeno answered them coolly. The west already had an emperor, Nepos, and it should take him back. But he wrote to Odoacer as a patrician, the rank Odoacer had asked for, and in practice he let the arrangement stand. In 497, after long talks, the emperor Anastasius sent back to Theoderic, by then king in Italy, all the ornaments of the palace that Odoacer had sent east, the Anonymus Valesianus says. Theoderic never called himself emperor.',
    events: ['odoacer-476ce'],
  },
  {
    q: 'Why did the soldiers want a third of Italy?',
    a: 'Because that was what allied soldiers elsewhere had been given. Since the Goths were settled in Aquitaine in 418, the western government had paid its federate armies in land, or in the taxes from it, rather than in coin it no longer had. By 476 the army of Italy was itself made up of such men, Sciri, Heruli and others, and they wanted the same settled footing. Procopius says they asked for a third. Historians still argue about what that meant in practice, a third of the land itself or a third of the tax it paid. Either way, Odoacer gave it to them.',
    events: ['visigoth-settlement-418ce', 'federate-society-440ce', 'foederati-382ce'],
  },
  {
    q: 'What is left of him?',
    a: 'His coins, mostly. Gold solidi and their thirds, tremisses, were struck for him in Italy, with his name, Romulus Augustus, round an emperor’s portrait. They are rare and much sought after, since he reigned for ten months. The castle he was sent to most likely stood on the islet in the bay of Naples that now carries the Castel dell’Ovo. His nickname has outlasted the rest. Writers in the century after him already called him Augustulus, and most histories still do.',
    events: ['odoacer-476ce'],
  },
];
