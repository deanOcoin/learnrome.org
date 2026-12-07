import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Diocletian split the Roman Empire in two?',
    a: "No, though it's often said. He shared the work, first with Maximian and then among four emperors, each with a court and an army near a frontier. But it stayed one empire. Laws went out in all four names, the coins were the same everywhere, and Diocletian was plainly the senior partner. What he did was make it normal for more than one man to rule. The empire was divided between colleagues again in 337, 364 and 395, and even the division of 395, the one people remember, was not meant as a split at the time.",
    events: ['tetrarchy-293ce', 'theodosius-division-395ce'],
  },
  {
    q: 'What happened to his system after he retired?',
    a: "It fell apart within two years. When Constantius died at York in 306, his army ignored the rules and hailed his son Constantine. Maximian's son Maxentius seized Rome, and Maximian came out of retirement to help him. Severus, the new emperor in the west, was captured and killed. The meeting at Carnuntum in 308 patched things up for a moment, but in 310 Maximian was made to hang himself, and in 311 Galerius died. Constantine beat Maxentius at the Milvian Bridge in 312 and Licinius in 324 and ruled alone, then left the empire to his sons, a succession by birth of the kind the four-emperor system was meant to replace.",
    events: ['abdication-305ce', 'milvian-312ce', 'constantine-sole-324ce'],
  },
  {
    q: 'Did the price edict work?',
    a: "No. Lactantius says blood was shed over trifles, goods vanished from sale and prices rose worse than before, until the law had to be let go. The diagnosis was wrong. The edict blamed greedy traders, but prices were rising because the state's own mints had filled the coinage with cheap alloy. And one price for the whole empire ignored the cost of carrying things, so a fair price beside an Egyptian granary could ruin a market in Gaul. The lasting fix came from Constantine: a gold coin, the solidus, that kept its weight and its worth for centuries.",
    events: ['prices-edict-301ce', 'debasement-215ce', 'solidus-312ce'],
  },
  {
    q: 'How many Christians died in the Great Persecution?',
    a: "Nobody knows. Eusebius and Lactantius describe it place by place but give no total. The usual modern estimate, W. H. C. Frend's, is about 3,000 to 3,500 put to death in all, and some historians think it was many more. Most of those deaths came after Diocletian retired, in the east under Galerius and Maximinus Daia; in Gaul and Britain, Lactantius says, Constantius did little more than pull down churches. It failed, and in 311 the dying Galerius granted the Christians toleration, and in 313 Constantine and Licinius gave every religion its freedom.",
    events: ['great-persecution-303ce', 'milan-313ce'],
  },
  {
    q: 'Did he really grow cabbages?',
    a: "The story comes from the Epitome de Caesaribus, a short history written about ninety years later, and it is the kind of neat saying such books love. The Latin word is olera, garden vegetables, though cabbages is how it is usually told. What is certain is the refusal. At Carnuntum in 308 the emperors wanted him back in power, and he would not take it. He was living in his palace near Salona, in the province where he was born, and he had planned his retirement years before, building the palace while he still ruled.",
    events: ['abdication-305ce'],
  },
  {
    q: 'What is left of his palace?',
    a: "Most of it, and people live in it. Split's old town fills the palace walls, and you can still walk its two crossing streets. The colonnaded court stands, and his octagonal tomb became the cathedral, dedicated to Domnius, a bishop of Salona put to death in his persecution. The little temple of Jupiter became the baptistery. The vaulted halls under his rooms, filled with rubbish for centuries, have been dug out and show the plan of the floor above. In Rome his enormous baths became Michelangelo's church of Santa Maria degli Angeli.",
    events: ['abdication-305ce', 'great-persecution-303ce'],
  },
  {
    q: 'Is the story of the boar true?',
    a: "The killing is. Histories written in the 360s say Diocletian killed Aper with his own hand in front of the army, after swearing he had no part in Numerian's death. Whether Aper really murdered the young emperor we can't tell; it suited the new man that he had. The Druid woman and her prophecy come only from the Historia Augusta, a late collection of emperors' lives full of invention, whose author claims his grandfather heard it from Diocletian himself. It is most likely a story made up to fit the name.",
    events: ['diocletian-284ce'],
  },
];
