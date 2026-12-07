import type { QA } from '../../types';

/** what a reader asks after the story: the tomb, the murder, what came of his army, his coins and his words */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Is the tomb at Vergina really his?',
    a: "No one can say for sure. Manolis Andronikos, who opened Tomb II in 1977, believed the burned bones in the gold box were Philip's, and the woman's in the antechamber those of one of his wives. Others date the tomb a generation later and give it to his son Philip III Arrhidaeus, killed in 317 and buried at Aigai by Cassander with his wife Eurydice. In 2015 a study of the bones from the smaller Tomb I next door found a man whose knee had been pierced and fused, which some take for the wound Philip got fighting the Triballi in 339. The argument goes on. The finds are shown in a museum built inside the mound.",
    events: ['alexander-336bce'],
  },
  {
    q: 'Who was behind his murder?',
    a: "Pausanias struck the blow, and why is still argued. Aristotle, who knew the Macedonian court, calls it a private grudge, and Diodorus tells it at length: Pausanias had been outraged by Attalus, the uncle of Philip's new wife Cleopatra, and Philip had refused to punish him. Others blamed Olympias, Alexander's mother, whom the new marriage had pushed aside, and some even blamed Alexander, who gained most. Justin accuses Olympias outright, while Plutarch reports the suspicion and leaves it open. Alexander had the men named as accomplices put to death, and Attalus too.",
    events: ['alexander-336bce'],
  },
  {
    q: 'Did Rome ever fight the army Philip built?',
    a: "Yes, though never in his lifetime. Alexander took Philip's army into Asia in 334 and won with it at the Granicus, Issus and Gaugamela, and the kingdoms his generals carved out afterwards all fought the Macedonian way, with pike phalanxes and heavy cavalry. Rome first met that way of war in Pyrrhus's battles in Italy, then in Macedon itself. At Cynoscephalae in 197 the legions caught a phalanx on broken ground, and at Pydna in 168 they destroyed the army of Perseus, the last king of Macedon. Polybius, who lived through it, wrote a famous comparison of the legion and the phalanx.",
    events: ['issus-333bce', 'gaugamela-331bce', 'pyrrhus-280bce', 'cynoscephalae-197bce', 'pydna-168bce'],
  },
  {
    q: 'Why is a furious speech called a philippic?',
    a: "Because of the speeches Demosthenes gave against Philip at Athens from 351 on, warning that he would swallow Greece city by city and urging the Athenians to act before it was too late. Four of them are called the Philippics, though the last may not be his; the Olynthiacs, for the city Philip razed in 348, are of the same kind. Demosthenes got his alliance with Thebes at last, and it lost at Chaeronea. Three centuries later Cicero, attacking Mark Antony in 44 and 43 BCE, called his own speeches Philippics, half in fun. Antony had him killed for them. The word has meant a furious attack ever since.",
    events: ['chaeronea-338bce', 'mutina-43bce', 'second-triumvirate-43bce'],
  },
  {
    q: 'What became of Philippi and his gold?',
    a: "Philippi, the mining town he named after himself, is where Antony and Octavian beat Brutus and Cassius in 42 BCE, and where, about a century later, Paul founded the church he wrote to in his letter to the Philippians. His gold staters, Apollo on one side and the racing chariot on the other, went on being struck long after he died and travelled far. The Celts of Gaul made their first gold coins as copies of them, the face and the chariot growing stranger with every copy, and those copies crossed to Britain, where the first coins struck on the island descend from them.",
    events: ['philippi-42bce', 'chaeronea-338bce'],
  },
  {
    q: 'Did he really lose an eye to an arrow?',
    a: "Yes. Diodorus, Justin and Didymus, who quotes historians of Philip's own day, all put the wound at the siege of Methone in 354, and Demosthenes, who saw him, lists it among his injuries. A later story says the archer was called Aster, 'star', and had written 'to Philip's right eye' on the arrow; that is legend, and too neat. In 1984 a team rebuilding the face of the man in Tomb II at Vergina thought they could see the old wound over his right eye. Others read the same marks as damage from the funeral fire, which is one more reason the tomb is argued over.",
  },
  {
    q: 'Why did a king of Macedon race at Olympia?',
    a: "Only Greeks could compete there, and Macedon's kings claimed to be Greeks descended from Heracles. Herodotus says an earlier Alexander had to prove his descent before the judges let him run. Philip's racehorse won in 356, and Plutarch says his chariots won there too, and that he had those wins stamped on his coins. They are there still: the two-horse chariot racing across his gold staters, and a boy jockey with a palm branch on his silver. His enemy Demosthenes still called him a barbarian. After Chaeronea Philip built a round shrine at Olympia, the Philippeion, with statues of himself and his family in gold and ivory, Pausanias says.",
    events: ['olympic-games-776bce'],
  },
];
