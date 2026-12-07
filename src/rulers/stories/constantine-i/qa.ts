import type { QA } from '../../types';

/** what a reader asks after the story: the sign checked, the famous claims, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Constantine really see a cross in the sky?',
    a: "We can't know what he saw, only who told it and when. Lactantius, writing within a few years of the battle, has a dream the night before and a sign marked on the soldiers' shields, and no vision in the sky. The cross of light over the sun, seen by the whole army with the words 'by this, conquer', comes from Eusebius's Life of Constantine, written after the emperor died, and it is missing from Eusebius's own earlier history. A speech of 310 had already given him a vision of Apollo. The arch the senate raised in 315 credits only 'the prompting of a divinity'.",
    events: ['milvian-312ce'],
  },
  {
    q: 'Did Constantine make Christianity the religion of the empire?',
    a: "No, though he made it the emperor's favourite. The letter he agreed with Licinius in 313 let everyone worship as they chose and gave the Christians back what had been taken from them. After that his favour went to the church: the Lateran basilica, the first St Peter's, clergy freed from costly civic duties. But most temples stayed open, the sun god stayed on his coins into the 320s, and he was baptised only on his deathbed. Nicene Christianity became the state's religion under Theodosius in 380, sixty-seven years after Milan.",
    events: ['milan-313ce', 'thessalonica-380ce'],
  },
  {
    q: 'Did the Council of Nicaea decide which books went into the Bible?',
    a: "No. That story is a modern myth, and the canon was never on the council's agenda. Nicaea dealt with what Arius taught about the Son, with the date of Easter and with twenty canons of church discipline. Its creed called the Son 'of one substance' with the Father, a word found nowhere in scripture, pressed on the bishops by the emperor's circle because Arius couldn't sign it. The canon took shape over centuries, and the nearest thing to a decisive list of the 27 books Christians added to the Jewish scriptures is a letter of Athanasius in 367.",
    events: ['nicaea-325ce'],
  },
  {
    q: 'Why did he wait until he was dying to be baptised?',
    a: "It was common then. Baptism was believed to wash away every sin once, so many Christians put it off until death was near, above all men in office, whose duties meant judging, punishing and making war. Eusebius says Constantine had hoped to be baptised in the Jordan, as Christ was. The bishop who baptised him at last, Eusebius of Nicomedia, belonged to the party that had lost at Nicaea; by then Constantine had recalled Arius and sent Athanasius into exile. After the rite, his biographer Eusebius says, he wore only white and never put on the purple again.",
    events: ['nicaea-325ce', 'constantine-sons-337ce'],
  },
  {
    q: 'Did Constantine move the capital from Rome and split the empire?',
    a: "Not really. Emperors had stopped living in Rome long before him: the tetrarchs ruled from Trier, Milan, Sirmium and Nicomedia, and Diocletian visited Rome perhaps once. Constantinople took Nicomedia's place as the seat in the east, while Rome kept its senate, its prefect and its free grain from Africa, and the empire stayed one state under one law. At his death in 337 it was shared among his three sons, who were at war within three years. The division of 395 came when Theodosius died, and even that was two courts of one empire.",
    events: ['constantinople-330ce', 'constantine-sons-337ce', 'theodosius-division-395ce'],
  },
  {
    q: 'What happened to his family after he died?',
    a: "The army settled the succession in its own way. Within months of his death in 337, soldiers at Constantinople killed nearly every male relative outside his own line, two half-brothers and seven nephews among them, and people at the time blamed his son Constantius II. Two small boys were spared, Gallus and Julian. The three sons divided the empire and then fought: Constantine II was killed invading his brother's Italy in 340, Constans was killed by a usurper in 350, and by 353 Constantius ruled alone. Julian, the boy who survived, became emperor in 361 and turned away from Christianity.",
    events: ['constantine-sons-337ce', 'julian-361ce'],
  },
  {
    q: 'What is left of Constantine today?',
    a: "More than you might expect. His arch still stands by the Colosseum, borrowed carvings and all. In the courtyard of the Capitoline Museums lie pieces of a colossal statue of him, among them a head eight feet high and a hand with one finger raised. In Istanbul his porphyry column still stands, scorched and bound with iron hoops, though its statue fell in 1106. His gold coin, the solidus, kept its weight for some seven hundred years. And Constantinople stayed the capital of an empire that called itself Roman until 1453.",
    events: ['solidus-312ce', 'constantinople-330ce', 'east-continues-1453'],
  },
];
