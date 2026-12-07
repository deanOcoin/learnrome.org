import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was it conquering Gaul or crossing the Rubicon that made Caesar an outlaw?',
    a: "The Rubicon. His command in Gaul was granted by law, the Lex Vatinia of 59 BCE and an addition from the senate, and it was extended, so the conquest, however far it went beyond what anyone had asked of him, was legal at Rome and celebrated there. What no law allowed was a governor bringing his army out of his province into Italy. The moment he crossed the stream with a legion in January 49 he became a public enemy. Oddly, his own account of the civil war leaves the river out altogether.",
    events: ['rubicon-49bce', 'gallic-wars-58bce', 'standoff-50bce'],
  },
  {
    q: 'Was Caesar the first Roman emperor?',
    a: "No, though it's an easy thing to assume, since the emperors after him carried his name as a title. Caesar was dictator, an old emergency office of the Republic, and what was new was that he held it for life. A month before he died he refused a king's crown in front of the crowd at the Lupercalia. The emperors' system was built by his adopted son Octavian, who after thirteen more years of civil war took Caesar's power while avoiding his titles, and was named Augustus in 27 BCE.",
    events: ['dictator-perpetuo-44bce', 'first-settlement-27bce'],
  },
  {
    q: 'What happened after the Ides of March?',
    a: "Not what the killers hoped. The city didn't rise for them, and within days a compromise pardoned them while keeping every one of Caesar's acts in force. Antony's speech at the funeral turned the crowd against them, and the will made Caesar's great-nephew Octavius his son and heir. In 43 Octavian, Antony and Lepidus joined forces and put their enemies on lists to be killed, Cicero among them, and in 42 they beat Brutus and Cassius at Philippi. Then Octavian and Antony fought each other, until Actium in 31.",
    events: ['caesars-will-44bce', 'second-triumvirate-43bce', 'philippi-42bce', 'actium-31bce'],
  },
  {
    q: "Did he really say 'Et tu, Brute'?",
    a: "No Roman source says so. The line is Shakespeare's, written about 1599. Suetonius says Caesar died without a word, only a groan at the first blow, though some reported that when he saw Marcus Brutus coming at him he said in Greek, 'You too, child?' Suetonius passes it on as hearsay. Two of his other famous lines stand on firmer ground: 'The die is cast' at the Rubicon, which Plutarch says he spoke in Greek, a line from the playwright Menander, and 'I came, I saw, I conquered', his report of the battle of Zela in 47.",
    events: ['assassination-44bce', 'rubicon-49bce', 'zela-47bce'],
  },
  {
    q: "How many people died in Caesar's wars?",
    a: "We don't know, and the ancient numbers can't settle it. Pliny the Elder gives 1,192,000 enemy dead in his battles, not counting the civil wars, and Plutarch says a million killed and a million enslaved out of three million who fought him. Historians think these figures inflated, since much of them goes back to Caesar's own claims, made to impress Rome. But the killing was real and enormous. In 55 BCE he massacred two migrating peoples, the Usipetes and Tencteri, during a truce, and Cato proposed in the senate that he be handed over to the enemy for it. His civil wars added tens of thousands of Roman dead.",
    events: ['gallic-wars-58bce', 'alesia-52bce', 'munda-45bce'],
  },
  {
    q: 'What is left of Caesar today?',
    a: "More than of almost any Roman. Every date in this app runs on his calendar, trimmed once by Pope Gregory in 1582, and July still carries his name. His Commentaries on the Gallic and civil wars are still read, and still argued with. In the Forum you can see what remains of the temple built where his body was burned, and the hall where he was killed lies in Largo di Torre Argentina, among ruins now looked after as a home for stray cats. His name became a title too: Kaiser in German, tsar in Russian.",
    events: ['calendar-46bce', 'commentarii-56bce'],
  },
  {
    q: 'What became of Cleopatra and Caesarion?',
    a: "Cleopatra was in Rome, staying at Caesar's house across the Tiber, when he was killed, and she sailed home soon after. Her son Ptolemy Caesar, whom the Alexandrians called Caesarion, was not yet three, and Caesar's will never mentioned him. She later joined her fortunes to Antony's, and after their defeat at Actium in 31 she killed herself as Octavian took Alexandria in 30. Caesarion was put to death on Octavian's orders that same year. Her side of all this is a story of its own.",
    events: ['alexandrian-war-48bce', 'actium-31bce', 'deaths-30bce'],
  },
];
